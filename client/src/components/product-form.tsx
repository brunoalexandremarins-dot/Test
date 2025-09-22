import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { insertProductSchema, type Product, type InsertProduct } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface ProductFormProps {
  product?: Product | null;
}

export default function ProductForm({ product }: ProductFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertProduct>({
    resolver: zodResolver(insertProductSchema),
    defaultValues: product ? {
      name: product.name,
      category: product.category as "eletronicos" | "roupas" | "casa" | "livros",
      price: product.price,
      stock: product.stock,
    } : {
      name: "",
      category: undefined,
      price: "",
      stock: 0,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertProduct) => apiRequest("POST", "/api/products", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Sucesso",
        description: "Produto criado com sucesso!",
      });
      form.reset();
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Falha ao criar produto",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: InsertProduct) => apiRequest("PUT", `/api/products/${product!.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Sucesso",
        description: "Produto atualizado com sucesso!",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Falha ao atualizar produto",
      });
    },
  });

  const onSubmit = (data: InsertProduct) => {
    if (product) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="product-form">
      <div>
        <Label htmlFor="name">Nome do Produto</Label>
        <Input
          id="name"
          {...form.register("name")}
          placeholder="Digite o nome do produto"
          data-testid="input-product-name"
        />
        {form.formState.errors.name && (
          <p className="text-sm text-red-500 mt-1">{form.formState.errors.name.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="category">Categoria</Label>
        <Select value={form.watch("category")} onValueChange={(value) => form.setValue("category", value as "eletronicos" | "roupas" | "casa" | "livros")}>
          <SelectTrigger data-testid="select-product-category">
            <SelectValue placeholder="Selecione uma categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="eletronicos">Eletrônicos</SelectItem>
            <SelectItem value="roupas">Roupas</SelectItem>
            <SelectItem value="casa">Casa e Jardim</SelectItem>
            <SelectItem value="livros">Livros</SelectItem>
          </SelectContent>
        </Select>
        {form.formState.errors.category && (
          <p className="text-sm text-red-500 mt-1">{form.formState.errors.category.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="price">Preço</Label>
        <Input
          id="price"
          type="text"
          {...form.register("price")}
          placeholder="10,50 ou 10.50"
          data-testid="input-product-price"
        />
        <p className="text-xs text-muted-foreground mt-1">Aceita formatos: 10,50 ou 10.50</p>
        {form.formState.errors.price && (
          <p className="text-sm text-red-500 mt-1">{form.formState.errors.price.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="stock">Estoque</Label>
        <Input
          id="stock"
          type="number"
          {...form.register("stock", { valueAsNumber: true })}
          placeholder="0"
          data-testid="input-product-stock"
        />
        {form.formState.errors.stock && (
          <p className="text-sm text-red-500 mt-1">{form.formState.errors.stock.message}</p>
        )}
      </div>

      <div className="flex space-x-3 pt-4">
        <Button type="button" variant="outline" className="flex-1">
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading} className="flex-1" data-testid="button-save-product">
          {isLoading ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
