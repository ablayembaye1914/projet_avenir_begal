package com.avenirbegal.dto;
import com.avenirbegal.enums.Role;
import jakarta.validation.constraints.*;
import lombok.*;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CreateUtilisateurRequest {
    @NotBlank private String nom;
    @NotBlank private String prenom;
    @NotBlank private String telephone;
    private String village;
    @NotBlank private String username;
    @NotBlank @Size(min = 6) private String password;
    private Role role = Role.ROLE_MEMBRE;
}
