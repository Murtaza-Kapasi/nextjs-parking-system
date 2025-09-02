'use client';

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { api } from "@/trpc/react";
import { ReactNode, useState } from "react";
import { createWSClient, wsLink, httpBatchLink, splitLink } from "@trpc/client";

const wsClient = createWSClient({
  url: "ws://localhost:3001", // adjust for prod
  retryDelayMs: () => 5000,
  onOpen: () => console.log("🔌 WS opened"),
  onClose: () => console.log("🔌 WS closed"),
});

const trpcClient = api.createClient({
  links: [
    splitLink({
      condition: (op) => {
        // console.log("📦 TRPC operation:", op.type, "path:", op.path);
        return op.type === "subscription";
      },
      true: wsLink({ client: wsClient }),
      false: httpBatchLink({
        url: "http://localhost:3000/api/trpc",
      }),
    }),
  ],
});

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  // const [wsClient] = useState(() =>
  //   createWSClient({
  //     url: "ws://localhost:3001", // adjust for prod
  //     retryDelayMs: () => 5000,
  //     onOpen: () => console.log("🔌 WS opened"),
  //     onClose: () => console.log("🔌 WS closed"),
  //   })
  // );

  // console.log("Creating TRPC client...");
  // const [trpcClient] = useState(() =>
  //   api.createClient({
  //     links: [
  //       splitLink({
  //         condition: (op) => {
  //           console.log("📦 TRPC operation:", op.type, "path:", op.path);
  //           return op.type === "subscription";
  //         },
  //         true: wsLink({ client: wsClient }),
  //         false: httpBatchLink({
  //           url: "http://localhost:3000/api/trpc",
  //         }),
  //       }),
  //     ],
  //   })
  // );

  return (
    <api.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </api.Provider>
  );
}



// 'use client';

// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { api, trpcClient } from "@/trpc/react";
// import { ReactNode, useState } from "react";

// export function Providers({ children }: { children: ReactNode }) {
//   const [queryClient] = useState(() => new QueryClient());

//   return (
//     <api.Provider client={trpcClient} queryClient={queryClient}>
//       <QueryClientProvider client={queryClient}>
//         {children}
//       </QueryClientProvider>
//     </api.Provider>
//   );
// }
