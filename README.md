# Factory Event Tracker

A backend system to receive, store, and analyze factory machine events. Built with Spring Boot and MySQL.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    REST Controllers                          │
│  ┌─────────────────┐       ┌─────────────────────┐          │
│  │ EventController │       │   StatsController   │          │
│  │ POST /events/   │       │   GET /stats        │          │
│  │      batch      │       │   GET /stats/       │          │
│  └────────┬────────┘       │   top-defect-lines  │          │
│           │                └──────────┬──────────┘          │
└───────────┼────────────────────────────┼────────────────────┘
            │                            │
┌───────────▼────────────────────────────▼────────────────────┐
│                       Services                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │  EventService   │  │  StatsService   │  │ Validation   │ │
│  │  (batch ingest) │  │  (calculations) │  │   Service    │ │
│  └────────┬────────┘  └────────┬────────┘  └──────────────┘ │
└───────────┼─────────────────────┼───────────────────────────┘
            │                     │
┌───────────▼─────────────────────▼───────────────────────────┐
│                   Repository Layer                           │
│             ┌─────────────────────────┐                      │
│             │    EventRepository      │                      │
│             │    (Spring Data JPA)    │                      │
│             └───────────┬─────────────┘                      │
└─────────────────────────┼───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                      MySQL Database                          │
│                   (machine_events table)                     │
└─────────────────────────────────────────────────────────────┘
```

## Dedupe/Update Logic

### How it works:
1. **Same eventId + Identical payload** → **DEDUPE** (ignore, don't save)
2. **Same eventId + Different payload**:
   - If new `receivedTime` is **newer** → **UPDATE** existing record
   - If new `receivedTime` is **older** → **IGNORE** (keep existing)
3. **New eventId** → **INSERT** new record

### Payload Comparison:
We compare these fields to determine if payload is "identical":
- `eventTime`
- `machineId`
- `factoryId`
- `lineId`
- `durationMs`
- `defectCount`

Note: `receivedTime` is NOT compared (it's set by our server).

## Thread-Safety

| Mechanism | Purpose |
|-----------|---------|
| `@Transactional` | Ensures atomic batch operations |
| `@Version` (Entity) | Optimistic locking prevents concurrent updates |
| Database UNIQUE constraint | Prevents duplicate `eventId` at DB level |
| Batch fetch before save | Reduces race condition window |

### How it ensures safety:
1. All operations in `processBatch()` run in a single transaction
2. If two threads try to insert same `eventId`, database constraint prevents duplicates
3. Optimistic locking (`@Version`) detects concurrent modifications

## Data Model

### machine_events Table

| Column | Type | Constraint |
|--------|------|------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT |
| event_id | VARCHAR(255) | NOT NULL, UNIQUE |
| event_time | TIMESTAMP | NOT NULL |
| received_time | TIMESTAMP | NOT NULL |
| machine_id | VARCHAR(255) | NOT NULL |
| factory_id | VARCHAR(255) | |
| line_id | VARCHAR(255) | |
| duration_ms | BIGINT | NOT NULL |
| defect_count | INTEGER | NOT NULL |
| version | BIGINT | Optimistic locking |

### Indexes:
- `idx_event_id` - UNIQUE on eventId
- `idx_machine_event_time` - (machineId, eventTime)
- `idx_line_event_time` - (lineId, eventTime)
- `idx_factory_event_time` - (factoryId, eventTime)

## Performance Strategy

| Optimization | Impact |
|--------------|--------|
| Batch lookup | Single query to find existing events |
| `saveAll()` | Batch insert instead of individual saves |
| `hibernate.jdbc.batch_size=50` | Groups inserts for efficiency |
| Database Indexes | O(log n) lookups instead of O(n) |
| HikariCP Connection Pool | Reuses connections (max 20) |

## Edge Cases & Assumptions

| Edge Case | How We Handle |
|-----------|---------------|
| `defectCount = -1` | Store event, exclude from defect calculations |
| `receivedTime` in request | Ignored, always set by server |
| Duplicate eventId | Dedupe if same payload, update if different |
| `durationMs < 0` or `> 6 hours` | Rejected with `INVALID_DURATION` |
| `eventTime > 15 min future` | Rejected with `FUTURE_EVENT_TIME` |
| Empty batch | Returns `accepted: 0` |
| Missing factoryId/lineId | Allowed (nullable fields) |

## Setup & Run Instructions

### Prerequisites:
- Java 17+
- Maven 3.8+
- MySQL 8.0+ (running on localhost:3306)

### Steps:

1. **Clone and navigate:**
```bash
cd factory-event-tracker
```

2. **Configure database** (optional - defaults to root/root):
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

3. **Build:**
```bash
mvn clean install -DskipTests
```

4. **Run:**
```bash
mvn spring-boot:run
```

5. **Run tests:**
```bash
mvn test
```

### API Endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/events/batch` | Ingest batch of events |
| GET | `/stats?machineId=M-001&start=...&end=...` | Get machine stats |
| GET | `/stats/top-defect-lines?factoryId=F01&from=...&to=...&limit=10` | Top defective lines |

## What I Would Improve With More Time

1. **Redis Caching** - Cache recent queries and dedup lookups
2. **Kafka Integration** - Event-driven architecture for high throughput
3. **API Rate Limiting** - Protect against burst traffic
4. **Pagination** - For large result sets in top-defect-lines
5. **Metrics & Monitoring** - Prometheus + Grafana dashboards
6. **Docker Compose** - One-command local setup
7. **OpenAPI/Swagger** - API documentation
8. **Circuit Breaker** - Resilience4j for fault tolerance
