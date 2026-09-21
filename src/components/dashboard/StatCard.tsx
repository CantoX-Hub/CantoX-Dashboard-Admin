import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { SparkLineChart } from "@mui/x-charts/SparkLineChart";
import type { StatMetric } from "../../types";
import { TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

const toneColor: Record<StatMetric["tone"], string> = {
  success: "primary.main",
  warning: "warning.main",
  info: "info.main",
};

interface StatCardProps {
  metric: StatMetric;
  index?: number;
}

export default function StatCard({ metric, index = 0 }: StatCardProps) {
  const color = toneColor[metric.tone];
  const positive = metric.delta >= 0;

  return (
    <Card
      component={motion.div}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
      sx={{
        p: 2.5,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        height: "100%",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: color }}
        />
        <Typography
          sx={{ fontSize: 13.5, color: "text.secondary", fontWeight: 500 }}
        >
          {metric.label}
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography sx={{ fontSize: 32, fontWeight: 700, lineHeight: 1 }}>
            {metric.value}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 1 }}>
            {positive ? (
              <TrendingUp size={15} color={"primary.main"} />
            ) : (
              <TrendingDown size={15} color="#DC2626" />
            )}
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 600,
                color: positive ? "primary.main" : "#DC2626",
              }}
            >
              {positive ? "+" : ""}
              {metric.delta}%
            </Typography>
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
              this month
            </Typography>
          </Box>
        </Box>

        <Box sx={{ width: 96, height: 44 }}>
          <SparkLineChart
            data={metric.trend}
            height={44}
            area
            showHighlight
            color={color}
          />
        </Box>
      </Box>
    </Card>
  );
}
