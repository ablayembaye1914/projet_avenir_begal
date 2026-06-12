package com.avenirbegal.dto;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class SuiviCotisationResponse {
    private Integer mois;
    private Integer annee;
    private List<UtilisateurResponse> membresAyantPaye;
    private List<UtilisateurResponse> membresNAyantPasPaye;
    private BigDecimal totalCollecte;
    private long nombrePaye;
    private long nombreNonPaye;
}
