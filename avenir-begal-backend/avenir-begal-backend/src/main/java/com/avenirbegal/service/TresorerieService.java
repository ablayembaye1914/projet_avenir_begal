package com.avenirbegal.service;

import com.avenirbegal.dto.DashboardResponse;
import com.avenirbegal.dto.MoisMontant;
import com.avenirbegal.dto.TresorerieResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TresorerieService {

    private final CotisationService cotisationService;
    private final DepenseService depenseService;
    private final UtilisateurService utilisateurService;

    public TresorerieResponse getTresorerie() {
        BigDecimal totalRecettes = cotisationService.getTotalCotisations();
        BigDecimal totalDepenses = depenseService.getTotalDepenses();
        BigDecimal solde = totalRecettes.subtract(totalDepenses);

        return TresorerieResponse.builder()
                .totalRecettes(totalRecettes)
                .totalDepenses(totalDepenses)
                .soldeActuel(solde)
                .build();
    }

    public DashboardResponse getDashboard() {
        LocalDate now = LocalDate.now();
        int moisActuel = now.getMonthValue();
        int anneeActuelle = now.getYear();

        BigDecimal totalRecettes = cotisationService.getTotalCotisations();
        BigDecimal totalDepenses = depenseService.getTotalDepenses();
        BigDecimal soldeActuel = totalRecettes.subtract(totalDepenses);
        BigDecimal cotisationsMois = cotisationService.getCotisationsMois(moisActuel, anneeActuelle);
        BigDecimal depensesMois = depenseService.getDepensesMois(moisActuel, anneeActuelle);

        List<MoisMontant> evolutionCotisations = buildEvolution(
                cotisationService.getEvolutionAnnee(anneeActuelle), anneeActuelle);
        List<MoisMontant> evolutionDepenses = buildEvolution(
                depenseService.getEvolutionAnnee(anneeActuelle), anneeActuelle);
        List<MoisMontant> evolutionSolde = calculerEvolutionSolde(evolutionCotisations, evolutionDepenses);

        return DashboardResponse.builder()
                .nombreMembres(utilisateurService.countMembres())
                .cotisationsDuMois(cotisationsMois)
                .depensesDuMois(depensesMois)
                .soldeActuel(soldeActuel)
                .evolutionCotisations(evolutionCotisations)
                .evolutionDepenses(evolutionDepenses)
                .evolutionSolde(evolutionSolde)
                .build();
    }

    private List<MoisMontant> buildEvolution(List<Object[]> data, int annee) {
        Map<Integer, BigDecimal> map = data.stream()
                .collect(Collectors.toMap(
                        row -> ((Number) row[0]).intValue(),
                        row -> row[1] instanceof BigDecimal ? (BigDecimal) row[1] :
                               BigDecimal.valueOf(((Number) row[1]).doubleValue())
                ));

        List<MoisMontant> result = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            String label = Month.of(m).getDisplayName(TextStyle.SHORT, Locale.FRENCH);
            result.add(MoisMontant.builder()
                    .moisLabel(label)
                    .montant(map.getOrDefault(m, BigDecimal.ZERO))
                    .build());
        }
        return result;
    }

    private List<MoisMontant> calculerEvolutionSolde(List<MoisMontant> cotisations, List<MoisMontant> depenses) {
        List<MoisMontant> soldes = new ArrayList<>();
        for (int i = 0; i < cotisations.size(); i++) {
            BigDecimal solde = cotisations.get(i).getMontant().subtract(depenses.get(i).getMontant());
            soldes.add(MoisMontant.builder()
                    .moisLabel(cotisations.get(i).getMoisLabel())
                    .montant(solde)
                    .build());
        }
        return soldes;
    }
}
