package com.lifestack.admin.service;

import com.lifestack.auth.service.LifeStackPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Set;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Records high-level workspace mutations per authenticated user for the Owner Admin feed.
 */
@Component
public class UserActivityInterceptor implements HandlerInterceptor {

    private static final Set<String> MUTATING_METHODS = Set.of("POST", "PUT", "PATCH", "DELETE");

    private final ObjectProvider<UserActivityService> activityServiceProvider;

    public UserActivityInterceptor(ObjectProvider<UserActivityService> activityServiceProvider) {
        this.activityServiceProvider = activityServiceProvider;
    }

    @Override
    public void afterCompletion(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler,
            Exception ex
    ) {
        if (ex != null) {
            return;
        }
        String method = request.getMethod();
        int status = response.getStatus();
        if (!MUTATING_METHODS.contains(method) || status < 200 || status >= 300) {
            return;
        }

        String path = request.getRequestURI();
        if (path.startsWith("/api/v1/auth/") || path.startsWith("/api/v1/system/") || path.startsWith("/api/v1/admin/")) {
            return;
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof LifeStackPrincipal principal)) {
            return;
        }

        ActionSummary summary = classify(method, path);
        if (summary != null) {
            activityServiceProvider.ifAvailable(svc ->
                    svc.recordAction(principal.getId(), summary.actionType(), summary.description()));
        }
    }

    private ActionSummary classify(String method, String path) {
        String verb = switch (method) {
            case "POST" -> "Created";
            case "PUT", "PATCH" -> "Updated";
            case "DELETE" -> "Deleted";
            default -> "Modified";
        };

        if (path.startsWith("/api/v1/tasks")) {
            if (path.endsWith("/status")) return new ActionSummary("TASK", "Updated daily task status");
            if (path.endsWith("/reschedule")) return new ActionSummary("TASK", "Rescheduled a task");
            return new ActionSummary("TASK", verb + " a daily task");
        }
        if (path.startsWith("/api/v1/job-applications")) {
            return new ActionSummary("JOB_APPLICATION", verb + " a job application");
        }
        if (path.startsWith("/api/v1/technologies") || path.startsWith("/api/v1/topics")) {
            return new ActionSummary("LEARNING", verb + " a learning technology or topic");
        }
        if (path.startsWith("/api/v1/goals") || path.startsWith("/api/v1/milestones")) {
            return new ActionSummary("GOAL", verb + " a goal or milestone");
        }
        if (path.startsWith("/api/v1/code")) {
            return new ActionSummary("CODE_VAULT", verb + " a code library item");
        }
        return null;
    }

    private record ActionSummary(String actionType, String description) {
    }
}
