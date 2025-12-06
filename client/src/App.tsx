import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import MustafarScene from "@/pages/Mustafar";
import DuelOfTheFates from "@/pages/DuelOfTheFates";
import InvisibleHand from "@/pages/InvisibleHand";
import PodRacing from "@/pages/PodRacing";
import Utapau from "@/pages/Utapau";
import PalpatineOffice from "@/pages/PalpatineOffice";
import Home from "@/pages/Home";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/mustafar" component={MustafarScene} />
      <Route path="/naboo" component={DuelOfTheFates} />
      <Route path="/dooku" component={InvisibleHand} />
      <Route path="/podracing" component={PodRacing} />
      <Route path="/utapau" component={Utapau} />
      <Route path="/office" component={PalpatineOffice} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
