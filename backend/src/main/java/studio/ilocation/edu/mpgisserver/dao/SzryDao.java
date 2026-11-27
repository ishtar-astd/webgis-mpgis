package studio.ilocation.edu.mpgisserver.dao;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface SzryDao {
    long querybyagerange(
            @Param("minAge") int minAge,
            @Param("maxAge") Integer maxAge
    );
    long querybygender(@Param("gender") String gender);
}
