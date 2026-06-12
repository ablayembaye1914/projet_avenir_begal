package com.avenirbegal.dto;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ConfigCotisationRequest {
    @NotNull @Positive private BigDecimal montantMensuel;
}
