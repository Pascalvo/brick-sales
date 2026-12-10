import { Alert, Container, Stack, Title } from "@mantine/core";
import { BrickLinkApiError } from "bricklink-api";
import { connection } from "next/server";

import { createPickListSource } from "@/bricklink/createPickListSource";
import { IncompleteCredentialsError } from "@/bricklink/credentials";
import { PickListView } from "@/components/PickListView";
import { loadPickList, type PickList } from "@/picking/loadPickList";

type PageData = { pickList: PickList } | { problem: string };

async function loadPageData(): Promise<PageData> {
  await connection();
  try {
    const source = createPickListSource(process.env);
    return { pickList: await loadPickList(source) };
  } catch (error) {
    if (error instanceof IncompleteCredentialsError) {
      return { problem: error.message };
    }
    if (error instanceof BrickLinkApiError) {
      return {
        problem: `BrickLink refused the request with ${error.meta.code} ${error.meta.message}: ${error.meta.description}`,
      };
    }
    throw error;
  }
}

export default async function Home() {
  const data = await loadPageData();

  return (
    <Container component="main" size="lg" py="xl">
      <Stack gap="lg">
        <Title order={1}>Orders to pick</Title>
        {"problem" in data ? (
          <Alert color="red" title="Can't load your orders">
            {data.problem}
          </Alert>
        ) : (
          <PickListView pickList={data.pickList} />
        )}
      </Stack>
    </Container>
  );
}
