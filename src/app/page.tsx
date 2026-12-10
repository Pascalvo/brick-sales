import { Container, Text, Title } from "@mantine/core";

export default function Home() {
  return (
    <Container component="main" py="xl">
      <Title order={1}>brick-sales</Title>
      <Text c="dimmed">Your orders to pick will show here.</Text>
    </Container>
  );
}
