package com.example.applications.events;

import java.time.Instant;
import java.util.UUID;

public record ApplicationCreatedEvent(
        UUID eventId,
        String eventType,
        int schemaVersion,
        Long applicationId,
        String name,
        String description,
        Instant occurredAt
) {
    public static ApplicationCreatedEvent from(com.example.applications.application.ApplicationEntity application) {
        return new ApplicationCreatedEvent(
                UUID.randomUUID(), "ApplicationCreated", 1,
                application.getId(), application.getName(), application.getDescription(), Instant.now());
    }
}
