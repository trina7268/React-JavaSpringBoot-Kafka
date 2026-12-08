package com.example.applications.events;

import com.example.applications.application.ApplicationEntity;
import com.example.applications.application.ApplicationRepository;
import com.example.applications.application.ApplicationResponse;
import com.example.applications.application.CreateApplicationRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationService {
    private final ApplicationRepository repository;
    private final KafkaTemplate<String, ApplicationCreatedEvent> kafkaTemplate;
    private final String topic;

    public ApplicationService(ApplicationRepository repository,
                              KafkaTemplate<String, ApplicationCreatedEvent> kafkaTemplate,
                              @Value("${app.kafka.application-created-topic}") String topic) {
        this.repository = repository;
        this.kafkaTemplate = kafkaTemplate;
        this.topic = topic;
    }

    @Transactional
    public ApplicationResponse create(CreateApplicationRequest request) {
        ApplicationEntity saved = repository.save(new ApplicationEntity(request.name().trim(), request.description()));
        ApplicationCreatedEvent event = ApplicationCreatedEvent.from(saved);
        // Use the database ID as the Kafka key to preserve per-application ordering.
        kafkaTemplate.send(topic, saved.getId().toString(), event);
        return ApplicationResponse.from(saved);
    }
}
