# React + Spring Boot Security + Confluent Kafka

A full-stack starter: a TypeScript React UI calls a Gradle/Spring Boot API to create and list applications. The API requires HTTP Basic authentication and publishes an `ApplicationCreated` JSON event to Kafka, keyed by application ID.

## Requirements

- JDK 21 or JDK 25
- Gradle 8.14 or newer
- Node.js 20+
- Docker Compose

Spring Boot is configured at version 4.2.0. The backend Gradle toolchain targets JDK 21; Gradle can select it from an installed JDK or toolchain configuration.

## Run locally

Start the single-node Confluent Kafka broker:

```bash
docker compose up -d kafka
```

In one terminal, start the API from the repository root:

```bash
gradle :backend:bootRun
```

The API uses an in-memory H2 database and listens on `http://localhost:8080`. For local development only, default API credentials are `appuser` / `local-dev-password`.

In another terminal, start the React UI:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL (usually `http://localhost:5173`). Enter the API credentials in the UI, connect, then create an application. The API saves the record and publishes an event to `applications.created`.

## Security configuration

HTTP Basic authentication protects API endpoints. Configure credentials before launching the backend:

```bash
export APP_USER='your-api-user'
export APP_PASSWORD='use-a-strong-secret'
gradle :backend:bootRun
```

The development defaults are not for production. HTTP Basic must be used over TLS outside local development. The UI sends credentials from browser memory per API request; avoid embedding production credentials in a frontend bundle. For a production deployment, prefer a proper identity provider/OAuth2 flow, secrets management, and a backend-for-frontend or equivalent architecture.

## Confluent Cloud

The compose broker is a local Confluent Platform Kafka broker with plaintext access. To connect the API to Confluent Cloud, set these environment variables when launching Spring Boot:

```bash
export KAFKA_BOOTSTRAP_SERVERS='your-bootstrap-server:9092'
export KAFKA_SECURITY_PROTOCOL=SASL_SSL
export KAFKA_SASL_MECHANISM=PLAIN
export KAFKA_SASL_JAAS_CONFIG='org.apache.kafka.common.security.plain.PlainLoginModule required username="YOUR_API_KEY" password="YOUR_API_SECRET";'
gradle :backend:bootRun
```

Keep credentials in a secret manager or environment variables; do not commit them. Ensure the topic exists and the Confluent identity is authorized to write to it. Override the topic with `KAFKA_APPLICATION_CREATED_TOPIC` if desired.

## API

- `GET /api/applications` — list saved applications (HTTP Basic required)
- `POST /api/applications` — create an application (HTTP Basic required); JSON body: `{"name":"Customer Portal","description":"Customer-facing UI"}`

The event contains `eventId`, `eventType`, `schemaVersion`, `applicationId`, `name`, `description`, and `occurredAt`. Consumers should be idempotent (for example, deduplicate by `eventId`).

## Reliability note

This starter sends the Kafka message during the service transaction, but a database commit and Kafka publish are not one atomic operation. For production delivery guarantees, replace this direct send with a transactional outbox and a retryable publisher, and use managed persistence (for example PostgreSQL) rather than the in-memory H2 database.
