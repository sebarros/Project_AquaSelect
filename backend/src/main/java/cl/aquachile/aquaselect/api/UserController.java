package cl.aquachile.aquaselect.api;
import cl.aquachile.aquaselect.repository.UserRepository;import org.springframework.web.bind.annotation.*;import org.springframework.security.access.prepost.PreAuthorize;import java.util.*;
@RestController @RequestMapping("/api/users")
public class UserController{
 private final UserRepository users;public UserController(UserRepository u){users=u;}
 @GetMapping("/evaluators") @PreAuthorize("hasAnyRole('ANALISTA','JEFATURA')")
 public List<String> evaluators(){return users.findAll().stream().filter(u->u.isActivo()&&u.getRol().equals("EVALUADOR")).map(u->u.getNombre()).toList();}
}
