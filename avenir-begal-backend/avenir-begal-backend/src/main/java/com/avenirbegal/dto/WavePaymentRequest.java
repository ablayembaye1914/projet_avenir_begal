package com.avenirbegal.dto;
import lombok.*;
import java.math.BigDecimal;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class WavePaymentRequest {
    private String phoneNumber;
    private BigDecimal amount;
    private String currency;
    private String reference;
    private String description;
}
