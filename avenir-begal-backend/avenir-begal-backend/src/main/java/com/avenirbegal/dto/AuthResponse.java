package com.avenirbegal.dto;
import com.avenirbegal.enums.Role;
import lombok.*;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AuthResponse {
    private String token;
    private String type;
    private Long id;
    private String username;
    private String nom;
    private String prenom;
    private Role role;
}
