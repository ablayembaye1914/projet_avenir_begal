package com.avenirbegal.dto;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardResponse {
    private Long nombreMembres;
    private BigDecimal cotisationsDuMois;
    private BigDecimal depensesDuMois;
    private BigDecimal soldeActuel;
    private List<MoisMontant> evolutionCotisations;
    private List<MoisMontant> evolutionDepenses;
    private List<MoisMontant> evolutionSolde;
}
