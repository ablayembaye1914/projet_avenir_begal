package com.avenirbegal.dto;
import jakarta.validation.constraints.*;
import lombok.*;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class InitierCotisationRequest {
    @NotNull private Integer mois;
    @NotNull private Integer annee;
    @NotBlank private String numeroPayeur;
}
