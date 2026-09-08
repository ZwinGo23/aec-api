package api.aec.repositories;

import api.aec.repositories.entities.AnnouncementEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<AnnouncementEntity, Long> {

    public List<AnnouncementEntity> findAllByValidityDateGreaterThanEqualOrderByValidityDateAscCreationDateDesc(LocalDate date);
}
