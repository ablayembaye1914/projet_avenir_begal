package com.avenirbegal.service;

import com.avenirbegal.dto.CreateDepenseRequest;
import com.avenirbegal.dto.DepenseResponse;
import com.avenirbegal.entity.Depense;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.exception.ResourceNotFoundException;
import com.avenirbegal.repository.DepenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DepenseService {

    private final DepenseRepository depenseRepository;
    private final JournalService journalService;

    public DepenseResponse creer(CreateDepenseRequest request, Utilisateur createur) {
        Depense depense = Depense.builder()
                .montant(request.getMontant())
                .description(request.getDescription())
                .categorie(request.getCategorie())
                .dateDepense(request.getDateDepense())
                .createur(createur)
                .build();
        Depense saved = depenseRepository.save(depense);
        journalService.enregistrer(createur, "CREATION_DEPENSE",
                "Dépense créée : " + saved.getDescription() + " - " + saved.getMontant() + " FCFA");
        return toResponse(saved);
    }

    public DepenseResponse modifier(Long id, CreateDepenseRequest request, Utilisateur modificateur) {
        Depense depense = getDepenseById(id);
        depense.setMontant(request.getMontant());
        depense.setDescription(request.getDescription());
        depense.setCategorie(request.getCategorie());
        depense.setDateDepense(request.getDateDepense());
        return toResponse(depenseRepository.save(depense));
    }

    public void supprimer(Long id) {
        Depense depense = getDepenseById(id);
        depenseRepository.delete(depense);
        journalService.enregistrer(null, "SUPPRESSION_DEPENSE", "Dépense supprimée id : " + id);
    }

    @Transactional(readOnly = true)
    public List<DepenseResponse> getToutes() {
        return depenseRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DepenseResponse getById(Long id) {
        return toResponse(getDepenseById(id));
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalDepenses() {
        BigDecimal total = depenseRepository.sumTotalDepenses();
        return total != null ? total : BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public BigDecimal getDepensesMois(Integer mois, Integer annee) {
        BigDecimal total = depenseRepository.sumDepensesByMoisAndAnnee(mois, annee);
        return total != null ? total : BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public List<Object[]> getEvolutionAnnee(Integer annee) {
        return depenseRepository.getDepensesParMois(annee);
    }

    private Depense getDepenseById(Long id) {
        return depenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dépense", id));
    }

    private DepenseResponse toResponse(Depense d) {
        return DepenseResponse.builder()
                .id(d.getId())
                .montant(d.getMontant())
                .description(d.getDescription())
                .categorie(d.getCategorie().name())
                .dateDepense(d.getDateDepense())
                .dateCreation(d.getDateCreation())
                .createurNom(d.getCreateur() != null ? d.getCreateur().getNom() + " " + d.getCreateur().getPrenom() : null)
                .build();
    }
}
