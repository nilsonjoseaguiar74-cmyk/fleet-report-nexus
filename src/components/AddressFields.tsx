import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface EnderecoData {
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  referencia: string;
}

interface AddressFieldsProps {
  endereco: EnderecoData;
  onChange: (field: keyof EnderecoData, value: string) => void;
}

const ESTADOS_BRASILEIROS = [
  { sigla: "AC", nome: "Acre" },
  { sigla: "AL", nome: "Alagoas" },
  { sigla: "AP", nome: "Amapá" },
  { sigla: "AM", nome: "Amazonas" },
  { sigla: "BA", nome: "Bahia" },
  { sigla: "CE", nome: "Ceará" },
  { sigla: "DF", nome: "Distrito Federal" },
  { sigla: "ES", nome: "Espírito Santo" },
  { sigla: "GO", nome: "Goiás" },
  { sigla: "MA", nome: "Maranhão" },
  { sigla: "MT", nome: "Mato Grosso" },
  { sigla: "MS", nome: "Mato Grosso do Sul" },
  { sigla: "MG", nome: "Minas Gerais" },
  { sigla: "PA", nome: "Pará" },
  { sigla: "PB", nome: "Paraíba" },
  { sigla: "PR", nome: "Paraná" },
  { sigla: "PE", nome: "Pernambuco" },
  { sigla: "PI", nome: "Piauí" },
  { sigla: "RJ", nome: "Rio de Janeiro" },
  { sigla: "RN", nome: "Rio Grande do Norte" },
  { sigla: "RS", nome: "Rio Grande do Sul" },
  { sigla: "RO", nome: "Rondônia" },
  { sigla: "RR", nome: "Roraima" },
  { sigla: "SC", nome: "Santa Catarina" },
  { sigla: "SP", nome: "São Paulo" },
  { sigla: "SE", nome: "Sergipe" },
  { sigla: "TO", nome: "Tocantins" },
];

export const AddressFields = ({ endereco, onChange }: AddressFieldsProps) => {
  return (
    <div className="space-y-3">
      {/* Linha 1: Logradouro + Número + Complemento */}
      <div className="grid grid-cols-12 gap-2 sm:gap-3">
        <div className="col-span-12 sm:col-span-7 space-y-1.5">
          <Label htmlFor="logradouro" className="text-xs font-medium text-foreground">
            Logradouro
          </Label>
          <Input
            id="logradouro"
            value={endereco.logradouro}
            onChange={(e) => onChange("logradouro", e.target.value)}
            placeholder="Rua, Avenida, etc."
            className="h-10 bg-input/50 border-border/50 placeholder:text-muted-foreground/50 text-sm"
            required
          />
        </div>
        
        <div className="col-span-5 sm:col-span-2 space-y-1.5">
          <Label htmlFor="numero" className="text-xs font-medium text-foreground">
            Número
          </Label>
          <Input
            id="numero"
            value={endereco.numero}
            onChange={(e) => onChange("numero", e.target.value)}
            placeholder="Nº"
            className="h-10 bg-input/50 border-border/50 placeholder:text-muted-foreground/50 text-sm"
          />
        </div>
        
        <div className="col-span-7 sm:col-span-3 space-y-1.5">
          <Label htmlFor="complemento" className="text-xs font-medium text-foreground">
            Complemento
          </Label>
          <Input
            id="complemento"
            value={endereco.complemento}
            onChange={(e) => onChange("complemento", e.target.value)}
            placeholder="Apto, Bloco..."
            className="h-10 bg-input/50 border-border/50 placeholder:text-muted-foreground/50 text-sm"
          />
        </div>
      </div>

      {/* Linha 2: Bairro + Cidade + UF */}
      <div className="grid grid-cols-12 gap-2 sm:gap-3">
        <div className="col-span-12 sm:col-span-4 space-y-1.5">
          <Label htmlFor="bairro" className="text-xs font-medium text-foreground">
            Bairro
          </Label>
          <Input
            id="bairro"
            value={endereco.bairro}
            onChange={(e) => onChange("bairro", e.target.value)}
            placeholder="Bairro"
            className="h-10 bg-input/50 border-border/50 placeholder:text-muted-foreground/50 text-sm"
          />
        </div>
        
        <div className="col-span-8 sm:col-span-5 space-y-1.5">
          <Label htmlFor="cidade" className="text-xs font-medium text-foreground">
            Cidade
          </Label>
          <Input
            id="cidade"
            value={endereco.cidade}
            onChange={(e) => onChange("cidade", e.target.value)}
            placeholder="Cidade"
            className="h-10 bg-input/50 border-border/50 placeholder:text-muted-foreground/50 text-sm"
            required
          />
        </div>
        
        <div className="col-span-4 sm:col-span-3 space-y-1.5">
          <Label htmlFor="uf" className="text-xs font-medium text-foreground">
            UF
          </Label>
          <Select value={endereco.uf} onValueChange={(value) => onChange("uf", value)}>
            <SelectTrigger className="h-10 bg-input/50 border-border/50 text-sm">
              <SelectValue placeholder="UF" />
            </SelectTrigger>
            <SelectContent>
              {ESTADOS_BRASILEIROS.map((estado) => (
                <SelectItem key={estado.sigla} value={estado.sigla}>
                  {estado.sigla}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Linha 3: Ponto de Referência */}
      <div className="space-y-1.5">
        <Label htmlFor="referencia" className="text-xs font-medium text-foreground">
          Ponto de Referência
        </Label>
        <Input
          id="referencia"
          value={endereco.referencia}
          onChange={(e) => onChange("referencia", e.target.value)}
          placeholder="Próximo ao posto Shell, em frente ao supermercado..."
          className="h-10 bg-input/50 border-border/50 placeholder:text-muted-foreground/50 text-sm"
        />
      </div>
    </div>
  );
};
