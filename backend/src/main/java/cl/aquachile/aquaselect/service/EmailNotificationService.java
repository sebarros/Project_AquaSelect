package cl.aquachile.aquaselect.service;
import org.springframework.beans.factory.annotation.Value;import org.springframework.http.MediaType;import org.springframework.stereotype.Service;import org.springframework.web.client.RestClient;import java.util.Map;
@Service
public class EmailNotificationService{
 private final String key,to,from;private final RestClient client=RestClient.create();
 public EmailNotificationService(@Value("${RESEND_API_KEY:}")String key,@Value("${CORREO_NOTIFICACIONES:}")String to,@Value("${RESEND_FROM_EMAIL:onboarding@resend.dev}")String from){this.key=key;this.to=to;this.from=from;}
 public void notifyApplication(String name,String email,String vacancy,String cvName){
  if(key.isBlank()||to.isBlank())return;
  client.post().uri("https://api.resend.com/emails").header("Authorization","Bearer "+key).contentType(MediaType.APPLICATION_JSON).body(Map.of("from","AquaSelect <"+from+">","to",new String[]{to},"subject","Nueva postulación: "+vacancy,"text","Nueva postulación recibida en AquaSelect.\nPostulante: "+name+"\nCorreo: "+email+"\nVacante: "+vacancy+"\nCV: "+cvName)).retrieve().toBodilessEntity();
 }
}
