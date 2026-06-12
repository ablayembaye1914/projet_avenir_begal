package com.avenirbegal.dto;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ConfigCotisationResponse {
    private Long id;
    private BigDecimal montantMensuel;
    private LocalDateTime dateModification;
}
