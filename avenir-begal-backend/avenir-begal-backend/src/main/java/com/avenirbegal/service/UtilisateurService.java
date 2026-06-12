package com.avenirbegal.service;

import com.avenirbegal.dto.*;
import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.enums.Role;
import com.avenirbegal.exception.BusinessException;
import com.avenirbegal.exception.ResourceNotFoundException;
import com.avenirbegal.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class UtilisateurService implements UserDetailsService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final JournalService journalService;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return utilisateurRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur introuvable : " + username));
    }

    public UtilisateurResponse creerMembre(CreateUtilisateurRequest request) {
        if (utilisateurRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Le nom d'utilisateur '" + request.getUsername() + "' est déjà utilisé");
        }
        if (utilisateurRepository.existsByTelephone(request.getTelephone())) {
            throw new BusinessException("Ce numéro de téléphone est déjà enregistré");
        }
        Utilisateur utilisateur = Utilisateur.builder()
                .nom(request.getNom())
                .prenom(request.getPrenom())
                .telephone(request.getTelephone())
                .village(request.getVillage())
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole() != null ? request.getRole() : Role.ROLE_MEMBRE)
                .actif(true)
                .build();
        Utilisateur saved = utilisateurRepository.save(utilisateur);
        journalService.enregistrer(null, "CREATION_MEMBRE", "Nouveau membre créé : " + saved.getUsername());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<UtilisateurResponse> getTousMembres() {
        return utilisateurRepository.findByRole(Role.ROLE_MEMBRE)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UtilisateurResponse getById(Long id) {
        return toResponse(getUtilisateurById(id));
    }

    public UtilisateurResponse modifier(Long id, UpdateUtilisateurRequest request) {
        Utilisateur utilisateur = getUtilisateurById(id);
        if (request.getNom() != null) utilisateur.setNom(request.getNom());
        if (request.getPrenom() != null) utilisateur.setPrenom(request.getPrenom());
        if (request.getTelephone() != null) {
            if (!request.getTelephone().equals(utilisateur.getTelephone()) &&
                utilisateurRepository.existsByTelephone(request.getTelephone())) {
                throw new BusinessException("Ce numéro de téléphone est déjà utilisé");
            }
            utilisateur.setTelephone(request.getTelephone());
        }
        if (request.getVillage() != null) utilisateur.setVillage(request.getVillage());
        return toResponse(utilisateurRepository.save(utilisateur));
    }

    public void supprimer(Long id) {
        Utilisateur utilisateur = getUtilisateurById(id);
        utilisateur.setActif(false);
        utilisateurRepository.save(utilisateur);
        journalService.enregistrer(null, "SUPPRESSION_MEMBRE", "Membre désactivé : " + utilisateur.getUsername());
    }

    public Utilisateur getUtilisateurById(Long id) {
        return utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
    }

    public UtilisateurResponse toResponse(Utilisateur u) {
        return UtilisateurResponse.builder()
                .id(u.getId())
                .nom(u.getNom())
                .prenom(u.getPrenom())
                .telephone(u.getTelephone())
                .village(u.getVillage())
                .username(u.getUsername())
                .role(u.getRole())
                .dateCreation(u.getDateCreation())
                .actif(u.isActif())
                .build();
    }

    @Transactional(readOnly = true)
    public long countMembres() {
        return utilisateurRepository.findByRole(Role.ROLE_MEMBRE).stream()
                .filter(Utilisateur::isActif).count();
    }
}
