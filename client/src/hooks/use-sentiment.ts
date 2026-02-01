import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

type PredictInput = z.infer<typeof api.predict.input>;
type PredictResponse = z.infer<typeof api.predict.responses[200]>;

export function useAnalyzeSentiment() {
  const { toast } = useToast();

  return useMutation<PredictResponse, Error, PredictInput>({
    mutationFn: async (data) => {
      // Validate input before sending (client-side check)
      const validated = api.predict.input.parse(data);
      
      const res = await fetch(api.predict.path, {
        method: api.predict.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        // Try to parse error message if available
        let errorMessage = "Analysis failed";
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || errorMessage;
        } catch {
          // ignore JSON parse error
        }
        throw new Error(errorMessage);
      }

      const result = await res.json();
      return api.predict.responses[200].parse(result);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to analyze sentiment. Please try again.",
        variant: "destructive",
      });
    },
  });
}
