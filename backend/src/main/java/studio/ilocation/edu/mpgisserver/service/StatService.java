package studio.ilocation.edu.mpgisserver.service;


import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import studio.ilocation.edu.mpgisserver.dao.SzryDao;
import studio.ilocation.edu.mpgisserver.entity.StatResultObject;

import java.util.ArrayList;
import java.util.List;

@Service
public class StatService {
    private final SzryDao dao;

    public StatService(SzryDao dao) {
        this.dao = dao;
    }

    public List<StatResultObject> statByAge(String breaks){
        List<Integer> boundaries = new ArrayList<>();
        int previous = 0;

        for (String part : breaks.split(",",-1)) {
            int boundary;
            try{
                boundary = Integer.parseInt(part.trim());
            }catch (NumberFormatException e){
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"breaks 必须是逗号分隔的整数");
            }
            if (boundary <= previous){
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,"breaks 必须是严格的递增整数"
                );
            }

            boundaries.add(boundary);
            previous = boundary;
        }

        List<StatResultObject> result = new ArrayList<>();
        int lower = 0;

        for (int upper : boundaries) {
            String name = lower == 0
                    ? "小于"+upper
                    : "[" + lower + "," + upper + "]";
            result.add(new StatResultObject(dao.querybyagerange(lower,upper),name));
            lower = upper;
        }

        result.add(new StatResultObject(
                dao .querybyagerange(lower,null),"大于或等于" + lower)
        );
        return result;
    }
    public List<StatResultObject> statByGrender(){
        return List.of(
                new StatResultObject(dao.querybygender("男"),"男" ),
                new StatResultObject(dao.querybygender("女"),"女" )
        );
    }



}
