package com.interview.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "audit_logs")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@AllArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID userId;
    private String userEmail;

    @Column(nullable = false)
    private String action;

    private String entityType;
    private String entityId;

    @Column(columnDefinition = "TEXT")
    private String details;

    private String ipAddress;
    private String userAgent;

    @Enumerated(EnumType.STRING)
    private LogLevel level = LogLevel.INFO;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public AuditLog() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID u) { this.userId = u; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String e) { this.userEmail = e; }
    public String getAction() { return action; }
    public void setAction(String a) { this.action = a; }
    public String getEntityType() { return entityType; }
    public void setEntityType(String t) { this.entityType = t; }
    public String getEntityId() { return entityId; }
    public void setEntityId(String i) { this.entityId = i; }
    public String getDetails() { return details; }
    public void setDetails(String d) { this.details = d; }
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ip) { this.ipAddress = ip; }
    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String ua) { this.userAgent = ua; }
    public LogLevel getLevel() { return level; }
    public void setLevel(LogLevel l) { this.level = l; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime t) { this.createdAt = t; }

    public enum LogLevel { INFO, WARNING, ERROR, CRITICAL }
}
