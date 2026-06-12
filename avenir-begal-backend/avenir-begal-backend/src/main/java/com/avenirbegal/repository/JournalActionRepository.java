package com.avenirbegal.repository;

import com.avenirbegal.entity.JournalAction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JournalActionRepository extends JpaRepository<JournalAction, Long> {
    List<JournalAction> findByUtilisateur_IdOrderByDateActionDesc(Long utilisateurId);
    List<JournalAction> findTop50ByOrderByDateActionDesc();
}
