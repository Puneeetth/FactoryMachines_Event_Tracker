package com.factory.eventtracker.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "machine_events", indexes = {
        @Index(name = "idx_event_id", columnList = "eventId", unique = true),
        @Index(name = "idx_machine_event_time", columnList = "machineId, eventTime"),
        @Index(name = "idx_line_event_time", columnList = "lineId, eventTime"),
        @Index(name = "idx_factory_event_time", columnList = "factoryId, eventTime")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MachineEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String eventId;

    @Column(nullable = false)
    private Instant eventTime;

    @Column(nullable = false)
    private Instant receivedTime;

    @Column(nullable = false)
    private String machineId;

    private String factoryId;

    private String lineId;

    @Column(nullable = false)
    private Long durationMs;

    @Column(nullable = false)
    private Integer defectCount;

    @Version
    private Long version;
}
