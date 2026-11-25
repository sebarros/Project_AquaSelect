package cl.aquachile.aquaselect.api;
import org.springframework.beans.factory.annotation.Value;import org.springframework.http.*;import org.springframework.web.bind.annotation.*;import org.springframework.web.client.RestClient;import org.apache.pdfbox.Loader;import org.apache.pdfbox.text.PDFTextStripper;import java.util.*;import java.io.IOException;
@RestController @RequestMapping("/api/ai")
public class AiController{
 private final String key,model;private final RestClient client=RestClient.create();
 public AiController(@Value("${app.ai.groq-key}")String k,@Value("${app.ai.groq-model}")String m){key=k;model=m;}
 @PostMapping("/analyze") public Map<String,String> analyze(@RequestBody Map<String,String>d)throws IOException{
  String cargo=d.get("cargo"),pdf=d.get("pdf");if(cargo==null||cargo.isBlank()||pdf==null)throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST,"Faltan cargo o CV");
  if(key.isBlank())throw new org.springframework.web.server.ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"IA no configurada en el servidor");
  byte[] bytes;try{bytes=Base64.getDecoder().decode(pdf);}catch(Exception e){throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST,"PDF inválido");}
  if(bytes.length==0||bytes.length>5*1024*1024)throw new org.springframework.web.server.ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,"CV máximo 5 MB");
  String text;try(var doc=Loader.loadPDF(bytes)){text=new PDFTextStripper().getText(doc);}if(text.isBlank())return Map.of("resultado","No se encontró texto en el PDF (¿es un escaneo/imagen?).");
  String instructions="Eres un asistente de selección de AquaChile. Responde en español y Markdown con secciones Puntaje, Resumen y Preguntas. Evalúa solo requisitos explícitos del cargo, no inventes datos, no consideres datos personales sensibles y presenta el resultado como apoyo, nunca como decisión automatizada.";
  Map response=client.post().uri("https://api.groq.com/openai/v1/chat/completions").header("Authorization","Bearer "+key).contentType(MediaType.APPLICATION_JSON).body(Map.of("model",model,"temperature",0.2,"max_tokens",1200,"messages",List.of(Map.of("role","system","content",instructions),Map.of("role","user","content","CARGO:\n"+cargo+"\n\nCV:\n"+text)))).retrieve().body(Map.class);
  var choices=(List<Map<String,Object>>)response.get("choices");var msg=(Map<String,Object>)choices.get(0).get("message");return Map.of("resultado",Objects.toString(msg.get("content"),"Sin respuesta de IA"));
 }
}