import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { insertBudgetSchema, type Budget, type InsertBudget, type Client } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface BudgetFormProps {
  budget?: Budget | null;
}

export default function BudgetForm({ budget }: BudgetFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const form = useForm<InsertBudget>({
    resolver: zodResolver(insertBudgetSchema),
    defaultValues: budget ? {
      number: budget.number,
      clientId: budget.clientId || undefined,
      clientName: budget.clientName,
      date: budget.date,
      value: budget.value,
      status: budget.status,
      notes: budget.notes || "",
    } : {
      number: "",
      clientId: undefined,
      clientName: "",
      date: new Date().toISOString().split('T')[0],
      value: "0",
      status: "pendente",
      notes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertBudget) => apiRequest("POST", "/api/budgets", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/budgets"] });
      toast({
        title: "Sucesso",
        description: "Orçamento criado com sucesso!",
      });
      form.reset();
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Falha ao criar orçamento",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: InsertBudget) => apiRequest("PUT", `/api/budgets/${budget!.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/budgets"] });
      toast({
        title: "Sucesso",
        description: "Orçamento atualizado com sucesso!",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Falha ao atualizar orçamento",
      });
    },
  });

  const handleClientChange = (clientId: string) => {
    const selectedClient = clients.find(c => c.id === clientId);
    if (selectedClient) {
      form.setValue("clientId", clientId);
      form.setValue("clientName", selectedClient.name);
    }
  };

  const onSubmit = (data: InsertBudget) => {
    if (budget) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="budget-form">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="number">Número</Label>
          <Input
            id="number"
            {...form.register("number")}
            placeholder="Ex: #001"
            data-testid="input-budget-number"
          />
          {form.formState.errors.number && (
            <p className="text-sm text-red-500 mt-1">{form.formState.errors.number.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="date">Data</Label>
          <Input
            id="date"
            type="date"
            {...form.register("date")}
            data-testid="input-budget-date"
          />
          {form.formState.errors.date && (
            <p className="text-sm text-red-500 mt-1">{form.formState.errors.date.message}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="client">Cliente</Label>
        <Select 
          value={form.watch("clientId") || ""} 
          onValueChange={handleClientChange}
        >
          <SelectTrigger data-testid="select-budget-client">
            <SelectValue placeholder="Selecione um cliente" />
          </SelectTrigger>
          <SelectContent>
            {clients.map((client) => (
              <SelectItem key={client.id} value={client.id}>
                {client.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {form.formState.errors.clientName && (
          <p className="text-sm text-red-500 mt-1">{form.formState.errors.clientName.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="value">Valor Total</Label>
        <Input
          id="value"
          type="number"
          step="0.01"
          {...form.register("value")}
          placeholder="0,00"
          data-testid="input-budget-value"
        />
        {form.formState.errors.value && (
          <p className="text-sm text-red-500 mt-1">{form.formState.errors.value.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="status">Status</Label>
        <Select value={form.watch("status")} onValueChange={(value) => form.setValue("status", value)}>
          <SelectTrigger data-testid="select-budget-status">
            <SelectValue placeholder="Selecione o status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pendente">Pendente</SelectItem>
            <SelectItem value="aprovado">Aprovado</SelectItem>
            <SelectItem value="rejeitado">Rejeitado</SelectItem>
          </SelectContent>
        </Select>
        {form.formState.errors.status && (
          <p className="text-sm text-red-500 mt-1">{form.formState.errors.status.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="notes">Observações</Label>
        <Textarea
          id="notes"
          {...form.register("notes")}
          rows={3}
          placeholder="Observações adicionais..."
          className="resize-none"
          data-testid="input-budget-notes"
        />
        {form.formState.errors.notes && (
          <p className="text-sm text-red-500 mt-1">{form.formState.errors.notes.message}</p>
        )}
      </div>

      <div className="flex space-x-3 pt-4">
        <Button type="button" variant="outline" className="flex-1">
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading} className="flex-1" data-testid="button-save-budget">
          {isLoading ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
