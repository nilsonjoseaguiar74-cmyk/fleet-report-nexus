import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, Check, ExternalLink } from "lucide-react";

interface Endereco {
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  uf: string;
}

interface MapPreviewProps {
  endereco: Endereco;
  onConfirm?: () => void;
}

export const MapPreview = ({ endereco, onConfirm }: MapPreviewProps) => {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const buildEmbedUrl = () => {
    const address = [
      endereco.logradouro,
      endereco.numero,
      endereco.bairro,
      endereco.cidade,
      endereco.uf
    ].filter(Boolean).join(", ") + ", Brasil";
    
    return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=17&output=embed`;
  };

  const openStreetView = () => {
    const address = [
      endereco.logradouro,
      endereco.numero,
      endereco.bairro,
      endereco.cidade,
      endereco.uf
    ].filter(Boolean).join(", ") + ", Brasil";
    
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}&layer=streetview`,
      "_blank"
    );
  };

  const openGoogleMaps = () => {
    const address = [
      endereco.logradouro,
      endereco.numero,
      endereco.bairro,
      endereco.cidade,
      endereco.uf
    ].filter(Boolean).join(", ") + ", Brasil";
    
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
      "_blank"
    );
  };

  const handleConfirm = () => {
    setIsConfirmed(true);
    onConfirm?.();
  };

  return (
    <div className="space-y-2 animate-fade-in">
      <div className="relative rounded-xl overflow-hidden border border-border/50 shadow-sm">
        {isLoading && (
          <div className="absolute inset-0 bg-muted/50 flex items-center justify-center z-10">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-5 w-5 animate-pulse" />
              <span className="text-sm">Carregando mapa...</span>
            </div>
          </div>
        )}
        
        <iframe
          src={buildEmbedUrl()}
          width="100%"
          height="200"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setIsLoading(false)}
          className="w-full h-[180px] sm:h-[220px]"
          title="Localização do endereço"
        />
        
        <div className="flex gap-2 p-2 bg-muted/30 border-t border-border/50">
          <Button
            type="button"
            variant={isConfirmed ? "default" : "outline"}
            size="sm"
            onClick={handleConfirm}
            className="flex-1 gap-1.5 text-xs"
          >
            {isConfirmed ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Confirmado
              </>
            ) : (
              <>
                <MapPin className="h-3.5 w-3.5" />
                Confirmar Local
              </>
            )}
          </Button>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openStreetView}
            className="flex-1 gap-1.5 text-xs"
          >
            <Navigation className="h-3.5 w-3.5" />
            Street View
          </Button>
          
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={openGoogleMaps}
            className="gap-1 text-xs px-2"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      
      <p className="text-[10px] text-muted-foreground/70 text-center">
        Verifique se o local está correto no mapa
      </p>
    </div>
  );
};
