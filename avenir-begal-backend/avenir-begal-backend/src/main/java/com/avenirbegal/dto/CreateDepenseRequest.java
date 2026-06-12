package com.avenirbegal.dto;
import com.avenirbegal.enums.CategorieDepense;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CreateDepenseRequest {
    @NotNull @Positive private BigDecimal montant;
    @NotBlank private String description;
    @NotNull private CategorieDepense categorie;
    @NotNull private LocalDate dateDepense;
}
