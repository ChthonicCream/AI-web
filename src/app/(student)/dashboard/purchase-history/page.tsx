"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { useGetOrders } from "@/hooks/queries/order/useOrder";
import { formatCurrency } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { Pagination } from "antd";
import { useT } from "@/lib/i18n/dictionary";

function PurchaseHistoryPage() {
  const { data, isLoading, error } = useGetOrders();
  const { t } = useT();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    setCurrentPage(1);
  }, [data]);

  const totalItems = data?.length ?? 0;
  const paginatedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    const startIndex = (currentPage - 1) * pageSize;
    return data.slice(startIndex, startIndex + pageSize);
  }, [data, currentPage, pageSize]);

  const renderNameStatusBadge = useCallback(
    (status: "pending" | "completed" | "failed") => {
      switch (status) {
        case "completed":
          return t.dashboardExtra.statusSuccess;
        case "pending":
          return t.dashboardExtra.statusPending;
        case "failed":
          return t.dashboardExtra.statusFailed;
        default:
          return status;
      }
    },
    [t.dashboardExtra],
  );

  const renderStatusBadge = (status: "pending" | "completed" | "failed") => {
    const statusConfig = {
      completed: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      failed: "bg-red-100 text-red-800",
    };

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium whitespace-nowrap ${statusConfig[status] || "bg-gray-100 text-gray-800"}`}
      >
        {renderNameStatusBadge(status)}
      </span>
    );
  };

  return (
    <div className="bg-white shadow h-max p-4 sm:p-6 rounded-2xl min-w-0 max-w-full overflow-hidden">
      <h2 className="text-2xl font-semibold mb-6">
        {t.dashboardExtra.purchaseTitle}
      </h2>

      {isLoading && (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="animate-spin text-gray-400" />
          <span className="ml-2 text-gray-500">
            {t.dashboardExtra.purchaseLoading}
          </span>
        </div>
      )}

      {!isLoading && error && (
        <div className="text-center py-10 text-red-500">
          {t.dashboardExtra.loadError}
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[540px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-4 px-2 text-gray-600 font-medium">
                ID
              </th>
              <th className="text-left py-4 px-2 text-gray-600 font-medium">
                {t.dashboardExtra.courseCol}
              </th>
              <th className="text-left py-4 px-2 text-gray-600 font-medium whitespace-nowrap">
                {t.dashboardExtra.dateCol}
              </th>
              <th className="text-left py-4 px-2 text-gray-600 font-medium whitespace-nowrap">
                {t.dashboardExtra.priceCol}
              </th>
              <th className="text-center py-4 px-2 text-gray-600 font-medium whitespace-nowrap">
                {t.dashboardExtra.statusCol}
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((order) => (
              <tr key={order.id} className="border-b border-gray-100">
                <td className="py-5 px-2 whitespace-nowrap">
                  <span className="text-gray-900 font-medium">
                    #{order.id.split("-")[0]}
                  </span>
                </td>
                <td className="py-5 px-2">
                  {order.items.map((item, index) => (
                    <div key={index} className="text-gray-900 font-medium">
                      {index + 1}: {item?.product?.title}
                    </div>
                  ))}
                </td>
                <td className="py-5 px-2 whitespace-nowrap">
                  <div className="text-gray-900">
                    {dayjs(order?.createdAt, "YYYY-MM-DDTHH:mm:ssZ").format(
                      "DD/MM/YYYY",
                    )}
                  </div>
                  <div className="text-sm text-gray-500">
                    {dayjs(order?.createdAt, "YYYY-MM-DDTHH:mm:ssZ").format(
                      "HH:mm",
                    )}
                  </div>
                </td>
                <td className="py-5 px-2 whitespace-nowrap">
                  <span className="text-gray-900 font-medium">
                    {formatCurrency(order?.payment?.amount)}đ
                  </span>
                </td>
                <td className="py-5 px-2 text-center">
                  {renderStatusBadge(order?.payment?.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!isLoading && (!data || data.length === 0) && (
        <div className="text-center py-12">
          <p className="text-gray-500">{t.dashboardExtra.purchaseEmpty}</p>
        </div>
      )}

      {totalItems > 0 && (
        <div className="mt-6 flex justify-end overflow-x-auto">
          <Pagination
            total={totalItems}
            current={currentPage}
            pageSize={pageSize}
            showSizeChanger
            pageSizeOptions={[5, 10, 20, 50]}
            onChange={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            }}
            showTotal={(total, range) =>
              `${range[0]}-${range[1]} ${t.dashboardExtra.ofLabel} ${total}`
            }
          />
        </div>
      )}
    </div>
  );
}

export default PurchaseHistoryPage;
