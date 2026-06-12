package com.avenirbegal.repository;

import com.avenirbegal.entity.Cotisation;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.enums.StatutPaiement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface CotisationRepository extends JpaRepository<Cotisation, Long> {

    List<Cotisation> findByUtilisateur(Utilisateur utilisateur);

    List<Cotisation> findByMoisAndAnnee(Integer mois, Integer annee);

    List<Cotisation> findByMoisAndAnneeAndStatut(Integer mois, Integer annee, StatutPaiement statut);

    Optional<Cotisation> findByUtilisateurAndMoisAndAnnee(Utilisateur utilisateur, Integer mois, Integer annee);

    boolean existsByUtilisateurAndMoisAndAnneeAndStatut(Utilisateur utilisateur, Integer mois, Integer annee, StatutPaiement statut);

    @Query("SELECT SUM(c.montant) FROM Cotisation c WHERE c.statut = 'PAYE' AND c.annee = :annee AND c.mois = :mois")
    BigDecimal sumMontantByMoisAndAnnee(@Param("mois") Integer mois, @Param("annee") Integer annee);

    @Query("SELECT SUM(c.montant) FROM Cotisation c WHERE c.statut = 'PAYE'")
    BigDecimal sumTotalCotisations();

    @Query("SELECT SUM(c.montant) FROM Cotisation c WHERE c.statut = 'PAYE' AND c.annee = :annee")
    BigDecimal sumCotisationsByAnnee(@Param("annee") Integer annee);

    @Query("SELECT c.mois, SUM(c.montant) FROM Cotisation c WHERE c.statut = 'PAYE' AND c.annee = :annee GROUP BY c.mois ORDER BY c.mois")
    List<Object[]> getMontantParMois(@Param("annee") Integer annee);

    @Query("SELECT c.utilisateur FROM Cotisation c WHERE c.mois = :mois AND c.annee = :annee AND c.statut = 'PAYE'")
    List<Utilisateur> findUtilisateursAyantPaye(@Param("mois") Integer mois, @Param("annee") Integer annee);

    @Query("SELECT u FROM Utilisateur u WHERE u.role = 'ROLE_MEMBRE' AND u.actif = true AND u.id NOT IN " +
           "(SELECT c.utilisateur.id FROM Cotisation c WHERE c.mois = :mois AND c.annee = :annee AND c.statut = 'PAYE')")
    List<Utilisateur> findUtilisateursNAyantPasPaye(@Param("mois") Integer mois, @Param("annee") Integer annee);

    Optional<Cotisation> findByTransactionWave(String transactionWave);
}
