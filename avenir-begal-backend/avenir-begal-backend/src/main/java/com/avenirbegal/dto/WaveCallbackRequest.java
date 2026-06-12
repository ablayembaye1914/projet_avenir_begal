package com.avenirbegal.dto;
import lombok.*;
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class WaveCallbackRequest {
    private String transactionId;
    private String status;
    private String reference;
    private String amount;
    private String phoneNumber;
}
