package io.bootify.minuta.repos;

import io.bootify.minuta.domain.ProgramacionMenu;
import org.springframework.data.jpa.repository.JpaRepository;


public interface ProgramacionMenuRepository extends JpaRepository<ProgramacionMenu, Integer> {

    ProgramacionMenu findFirstByMenuIdMenu(Integer idMenu);

}
