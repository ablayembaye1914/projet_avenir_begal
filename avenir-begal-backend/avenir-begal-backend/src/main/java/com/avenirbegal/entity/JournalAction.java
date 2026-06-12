package com.avenirbegal.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "journal_action")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JournalAction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utilisateur_id")
    private Utilisateur utilisateur;

    @Column(nullable = false)
    private String action;

    private String details;

    @Column(name = "ip_address")
    private String ipAddress;

    @Column(name = "date_action")
    private LocalDateTime dateAction;

    @PrePersist
    public void prePersist() {
        this.dateAction = LocalDateTime.now();
    }
}
