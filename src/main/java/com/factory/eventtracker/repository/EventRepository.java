package com.factory.eventtracker.repository;

import com.factory.eventtracker.entity.MachineEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRepository extends JpaRepository<MachineEvent, Long> {

        Optional<MachineEvent> findByEventId(String eventId);

        List<MachineEvent> findByMachineIdAndEventTimeBetween(
                        String machineId,
                        Instant start,
                        Instant end);

        @Query("SELECT e FROM MachineEvent e WHERE e.machineId = :machineId " +
                        "AND e.eventTime >= :start AND e.eventTime < :end")
        List<MachineEvent> findByMachineIdAndTimeRange(
                        @Param("machineId") String machineId,
                        @Param("start") Instant start,
                        @Param("end") Instant end);

        @Query("SELECT COUNT(e) FROM MachineEvent e WHERE e.machineId = :machineId " +
                        "AND e.eventTime >= :start AND e.eventTime < :end")
        long countByMachineIdAndTimeRange(
                        @Param("machineId") String machineId,
                        @Param("start") Instant start,
                        @Param("end") Instant end);

        @Query("""
                        SELECT COALESCE(SUM(
                            CASE WHEN me.defectCount >= 0 THEN me.defectCount ELSE 0 END
                        ), 0)
                        FROM MachineEvent me
                        WHERE me.machineId = :machineId
                        AND me.eventTime >= :start
                        AND me.eventTime < :end
                        """)
        long sumDefectsByMachineIdAndTimeRange(String machineId, Instant start, Instant end);

        @Query("""
                            SELECT e.lineId,
                                   COALESCE(SUM(
                                       CASE WHEN e.defectCount >= 0 THEN e.defectCount ELSE 0 END
                                   ), 0),
                                   COUNT(e)
                            FROM MachineEvent e
                            WHERE e.factoryId = :factoryId
                              AND e.eventTime >= :start
                              AND e.eventTime < :end
                              AND e.lineId IS NOT NULL
                            GROUP BY e.lineId
                            ORDER BY COALESCE(SUM(
                                       CASE WHEN e.defectCount >= 0 THEN e.defectCount ELSE 0 END
                                   ), 0) DESC
                        """)
        List<Object[]> findTopDefectLines(
                        @Param("factoryId") String factoryId,
                        @Param("start") Instant start,
                        @Param("end") Instant end);

        List<MachineEvent> findByEventIdIn(List<String> eventIds);
}
