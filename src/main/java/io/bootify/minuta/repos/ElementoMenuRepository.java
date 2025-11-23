package io.bootify.minuta.repos;

import io.bootify.minuta.domain.ElementoMenu;
import org.springframework.data.jpa.repository.JpaRepository;


public interface ElementoMenuRepository extends JpaRepository<ElementoMenu, Integer> {

    ElementoMenu findFirstByMenuIdMenu(Integer idMenu);

}
