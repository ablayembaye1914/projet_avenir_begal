package com.avenirbegal.service;

import com.avenirbegal.dto.ConfigCotisationRequest;
import com.avenirbegal.dto.ConfigCotisationResponse;
import com.avenirbegal.entity.ConfigCotisation;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.repository.ConfigCotisationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
@Transactional
public class ConfigCotisationService {

    private final ConfigCotisationRepository configRepository;

    @Value("${app.cotisation.montant-defaut}")
    private BigDecimal montantDefaut;

    public BigDecimal getMontantActuel() {
        return configRepository.findTopByOrderByDateModificationDesc()
                .map(ConfigCotisation::getMontantMensuel)
                .orElse(montantDefaut);
    }

    public ConfigCotisationResponse getMontantConfig() {
        return configRepository.findTopByOrderByDateModificationDesc()
                .map(c -> ConfigCotisationResponse.builder()
                        .id(c.getId())
                        .montantMensuel(c.getMontantMensuel())
                        .dateModification(c.getDateModification())
                        .build())
                .orElse(ConfigCotisationResponse.builder()
                        .montantMensuel(montantDefaut)
                        .build());
    }

    public ConfigCotisationResponse definirMontant(ConfigCotisationRequest request, Utilisateur admin) {
        ConfigCotisation config = ConfigCotisation.builder()
                .montantMensuel(request.getMontantMensuel())
                .modifiePar(admin)
                .build();
        ConfigCotisation saved = configRepository.save(config);
        return ConfigCotisationResponse.builder()
                .id(saved.getId())
                .montantMensuel(saved.getMontantMensuel())
                .dateModification(saved.getDateModification())
                .build();
    }
}
