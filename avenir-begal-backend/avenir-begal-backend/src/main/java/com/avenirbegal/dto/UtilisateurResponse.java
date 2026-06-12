package com.avenirbegal.dto;
import com.avenirbegal.enums.Role;
import lombok.*;
import java.time.LocalDateTime;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class UtilisateurResponse {
    private Long id;
    private String nom;
    private String prenom;
    private String telephone;
    private String village;
    private String username;
    private Role role;
    private LocalDateTime dateCreation;
    private boolean actif;
}
