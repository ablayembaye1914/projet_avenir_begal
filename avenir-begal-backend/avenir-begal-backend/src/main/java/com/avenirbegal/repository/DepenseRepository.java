package com.avenirbegal.repository;

import com.avenirbegal.entity.Depense;
import com.avenirbegal.enums.CategorieDepense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface DepenseRepository extends JpaRepository<Depense, Long> {

    List<Depense> findByCategorie(CategorieDepense categorie);

    List<Depense> findByDateDepenseBetween(LocalDate debut, LocalDate fin);

    @Query("SELECT SUM(d.montant) FROM Depense d")
    BigDecimal sumTotalDepenses();

    @Query("SELECT SUM(d.montant) FROM Depense d WHERE MONTH(d.dateDepense) = :mois AND YEAR(d.dateDepense) = :annee")
    BigDecimal sumDepensesByMoisAndAnnee(@Param("mois") Integer mois, @Param("annee") Integer annee);

    @Query("SELECT SUM(d.montant) FROM Depense d WHERE YEAR(d.dateDepense) = :annee")
    BigDecimal sumDepensesByAnnee(@Param("annee") Integer annee);

    @Query("SELECT MONTH(d.dateDepense), SUM(d.montant) FROM Depense d WHERE YEAR(d.dateDepense) = :annee GROUP BY MONTH(d.dateDepense) ORDER BY MONTH(d.dateDepense)")
    List<Object[]> getDepensesParMois(@Param("annee") Integer annee);

    @Query("SELECT d FROM Depense d WHERE MONTH(d.dateDepense) = :mois AND YEAR(d.dateDepense) = :annee")
    List<Depense> findByMoisAndAnnee(@Param("mois") Integer mois, @Param("annee") Integer annee);
}
