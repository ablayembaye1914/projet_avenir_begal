package com.avenirbegal.dto;
import lombok.*;
import java.math.BigDecimal;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class TresorerieResponse {
    private BigDecimal totalRecettes;
    private BigDecimal totalDepenses;
    private BigDecimal soldeActuel;
}
