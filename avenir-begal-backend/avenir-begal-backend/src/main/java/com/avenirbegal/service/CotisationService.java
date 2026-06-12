package com.avenirbegal.service;

import com.avenirbegal.dto.*;
import com.avenirbegal.entity.Cotisation;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.enums.StatutPaiement;
import com.avenirbegal.exception.BusinessException;
import com.avenirbegal.exception.ResourceNotFoundException;
import com.avenirbegal.repository.CotisationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CotisationService {

    private final CotisationRepository cotisationRepository;
    private final ConfigCotisationService configService;
    private final UtilisateurService utilisateurService;
    private final WaveService waveService;
    private final JournalService journalService;

    public CotisationResponse initierPaiement(Long utilisateurId, InitierCotisationRequest request) {
        Utilisateur utilisateur = utilisateurService.getUtilisateurById(utilisateurId);

        if (cotisationRepository.existsByUtilisateurAndMoisAndAnneeAndStatut(
                utilisateur, request.getMois(), request.getAnnee(), StatutPaiement.PAYE)) {
            throw new BusinessException("Cotisation déjà payée pour ce mois");
        }

        BigDecimal montant = configService.getMontantActuel();
        String waveRef = waveService.initierPaiement(request.getNumeroPayeur(), montant,
                "Cotisation " + request.getMois() + "/" + request.getAnnee());

        Cotisation cotisation = Cotisation.builder()
                .utilisateur(utilisateur)
                .montant(montant)
                .mois(request.getMois())
                .annee(request.getAnnee())
                .transactionWave(waveRef)
                .statut(StatutPaiement.EN_ATTENTE)
                .numeroPayeur(request.getNumeroPayeur())
                .build();

        return toResponse(cotisationRepository.save(cotisation));
    }

    public void confirmerPaiement(String transactionWave, String statut) {
        Cotisation cotisation = cotisationRepository.findByTransactionWave(transactionWave)
                .orElseThrow(() -> new ResourceNotFoundException("Cotisation avec transaction " + transactionWave + " introuvable"));

        if ("SUCCESS".equalsIgnoreCase(statut)) {
            cotisation.setStatut(StatutPaiement.PAYE);
            cotisation.setDatePaiement(java.time.LocalDateTime.now());
            journalService.enregistrer(cotisation.getUtilisateur(), "PAIEMENT_COTISATION",
                    "Paiement confirmé : " + transactionWave);
        } else {
            cotisation.setStatut(StatutPaiement.ECHOUE);
        }
        cotisationRepository.save(cotisation);
    }

    @Transactional(readOnly = true)
    public SuiviCotisationResponse getSuiviMois(Integer mois, Integer annee) {
        List<Utilisateur> ayantPaye = cotisationRepository.findUtilisateursAyantPaye(mois, annee);
        List<Utilisateur> nAyantPasPaye = cotisationRepository.findUtilisateursNAyantPasPaye(mois, annee);
        BigDecimal total = cotisationRepository.sumMontantByMoisAndAnnee(mois, annee);

        return SuiviCotisationResponse.builder()
                .mois(mois)
                .annee(annee)
                .membresAyantPaye(ayantPaye.stream().map(utilisateurService::toResponse).collect(Collectors.toList()))
                .membresNAyantPasPaye(nAyantPasPaye.stream().map(utilisateurService::toResponse).collect(Collectors.toList()))
                .totalCollecte(total != null ? total : BigDecimal.ZERO)
                .nombrePaye(ayantPaye.size())
                .nombreNonPaye(nAyantPasPaye.size())
                .build();
    }

    @Transactional(readOnly = true)
    public List<CotisationResponse> getHistoriqueByMembre(Long utilisateurId) {
        Utilisateur utilisateur = utilisateurService.getUtilisateurById(utilisateurId);
        return cotisationRepository.findByUtilisateur(utilisateur)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CotisationResponse> getToutesCotisations() {
        return cotisationRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalCotisations() {
        BigDecimal total = cotisationRepository.sumTotalCotisations();
        return total != null ? total : BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public BigDecimal getCotisationsMois(Integer mois, Integer annee) {
        BigDecimal total = cotisationRepository.sumMontantByMoisAndAnnee(mois, annee);
        return total != null ? total : BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public List<Object[]> getEvolutionAnnee(Integer annee) {
        return cotisationRepository.getMontantParMois(annee);
    }

    private CotisationResponse toResponse(Cotisation c) {
        return CotisationResponse.builder()
                .id(c.getId())
                .utilisateurId(c.getUtilisateur().getId())
                .nomMembre(c.getUtilisateur().getNom())
                .prenomMembre(c.getUtilisateur().getPrenom())
                .montant(c.getMontant())
                .mois(c.getMois())
                .annee(c.getAnnee())
                .datePaiement(c.getDatePaiement())
                .transactionWave(c.getTransactionWave())
                .statut(c.getStatut().name())
                .numeroPayeur(c.getNumeroPayeur())
                .build();
    }
}
