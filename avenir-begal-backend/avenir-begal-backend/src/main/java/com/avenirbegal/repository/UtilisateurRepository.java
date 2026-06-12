package com.avenirbegal.repository;

import com.avenirbegal.entity.Utilisateur;
import com.avenirbegal.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {

    Optional<Utilisateur> findByUsername(String username);

    Optional<Utilisateur> findByTelephone(String telephone);

    boolean existsByUsername(String username);

    boolean existsByTelephone(String telephone);

    List<Utilisateur> findByRole(Role role);

    List<Utilisateur> findByActifTrue();
}
