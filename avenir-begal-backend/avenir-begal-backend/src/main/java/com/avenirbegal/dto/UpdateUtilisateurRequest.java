package com.avenirbegal.dto;
import lombok.*;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class UpdateUtilisateurRequest {
    private String nom;
    private String prenom;
    private String telephone;
    private String village;
}
