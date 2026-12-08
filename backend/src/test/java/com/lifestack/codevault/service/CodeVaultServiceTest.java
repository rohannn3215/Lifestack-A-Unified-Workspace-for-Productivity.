package com.lifestack.codevault.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import com.lifestack.auth.service.CurrentUserService;
import com.lifestack.codevault.dto.CreateCodeFileRequest;
import com.lifestack.codevault.repository.CodeFileRepository;
import com.lifestack.common.exception.BusinessRuleException;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CodeVaultServiceTest {

    @Mock
    private CodeFileRepository codeFileRepository;

    @Mock
    private CurrentUserService currentUserService;

    @InjectMocks
    private CodeVaultService codeVaultService;

    @Test
    void rejectsCodeFilesLargerThan500Kb() {
        UUID userId = UUID.randomUUID();
        when(currentUserService.getCurrentUserId()).thenReturn(userId);
        when(codeFileRepository.findByUserIdAndParentIdIsNullAndNameIgnoreCase(userId, "Large.java"))
                .thenReturn(Optional.empty());

        String oversized = "a".repeat(CodeVaultService.MAX_FILE_BYTES + 1);
        CreateCodeFileRequest request = new CreateCodeFileRequest(
                "Large.java",
                null,
                "java",
                oversized,
                null
        );

        assertThatThrownBy(() -> codeVaultService.createFile(request))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("500 KB");
    }
}
