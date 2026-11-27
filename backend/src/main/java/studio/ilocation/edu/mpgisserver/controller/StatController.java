package studio.ilocation.edu.mpgisserver.controller;


import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import studio.ilocation.edu.mpgisserver.service.StatService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/stat")
@CrossOrigin(origins = "http://localhost:63343")
public class StatController<StartResultObject> {
    private final StatService service;

    public StatController(StatService service) {
        this.service = service;
    }

    @GetMapping("/gender")
    public Map<String , List<StartResultObject>> gender() {
        return Map.of("result", (List<StartResultObject>) service.statByGrender());
    }

    @GetMapping("/age")
    public Map<String , List<StartResultObject>> age(@RequestParam("breaks")  String breaks) {

        return Map.of("result", (List<StartResultObject>) service.statByAge(breaks));

    }

}
