package com.lifestack.codevault.dto;

import java.util.UUID;

public record BreadcrumbItem(
        UUID id,
        String name
) {
}
