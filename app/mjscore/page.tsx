"use client"

import { Box, Table, Text } from "@chakra-ui/react";
import { hus, mj_scores } from "../../constant/mjConst";





export default function Home() {
    
  return (
    <Box className="app-page-card">
      <Box className="app-page-heading">
        <Box>
          <Text className="app-page-eyebrow">POINT TABLE</Text>
          <Text as="h1" fontSize="2xl" fontWeight="900">点数表</Text>
        </Box>
      </Box>
      <Box display="grid" gap={5}>
        {[{ title: '親', rows: mj_scores.parent }, { title: '子', rows: mj_scores.child }].map((table) => (
          <Box key={table.title}>
            <Text className="app-section-title" mb={3}>{table.title}</Text>
            <Table.ScrollArea className="app-score-table" borderWidth="0">
              <Table.Root size="sm" variant="outline" showColumnBorder>
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeader textAlign="center" width="70px">{table.title}</Table.ColumnHeader>
                    {hus.map((hu) => <Table.ColumnHeader key={hu} textAlign="center">{hu}</Table.ColumnHeader>)}
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {table.rows.map((row) => (
                    <Table.Row key={row.han}>
                      <Table.Cell textAlign="center" fontWeight="800" bg="gray.50">{row.han}</Table.Cell>
                      {row.scores.map((score) => (
                        <Table.Cell key={score.hu} textAlign="center">
                          {table.title === '親' ? (
                            <Box><Text>{score.score.ron === 0 ? '-' : score.score.ron}</Text><Text color="gray.600">{score.score.tumo === 0 ? '-' : `${score.score.tumo} オール`}</Text></Box>
                          ) : (
                            <Box><Text>{score.score.ron === 0 ? '-' : score.score.ron}</Text><Text color="gray.600">{typeof score.score.tumo === 'object' && score.score.tumo.child === 0 ? '-' : typeof score.score.tumo === 'object' ? `${score.score.tumo.child}-${score.score.tumo.parent}` : '-'}</Text></Box>
                          )}
                        </Table.Cell>
                      ))}
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Table.ScrollArea>
          </Box>
        ))}
      </Box>
    </Box>
  );
}