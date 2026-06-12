package com.avenirbegal.service;

import com.avenirbegal.entity.JournalAction;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.repository.JournalActionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JournalService {

    private final JournalActionRepository journalRepository;

    public void enregistrer(Utilisateur utilisateur, String action, String details) {
        JournalAction journal = JournalAction.builder()
                .utilisateur(utilisateur)
                .action(action)
                .details(details)
                .build();
        journalRepository.save(journal);
    }

    public void enregistrer(Utilisateur utilisateur, String action, String details, String ip) {
        JournalAction journal = JournalAction.builder()
                .utilisateur(utilisateur)
                .action(action)
                .details(details)
                .ipAddress(ip)
                .build();
        journalRepository.save(journal);
    }
}
