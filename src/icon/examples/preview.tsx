/** Preview */
import { Space } from '@korzun/design/component';
import { CheckFilledIcon } from '@korzun/design/icon/filled';
import {
  Book2Icon,
  HomeIcon,
  SearchIcon,
  SettingsIcon,
  UploadIcon,
  UserIcon,
} from '@korzun/design/icon/outline';

const icons = [
  HomeIcon,
  Book2Icon,
  SearchIcon,
  UploadIcon,
  UserIcon,
  CheckFilledIcon,
  SettingsIcon,
];

export default function Preview() {
  return (
    <Space gap="lg">
      {icons.map((Icon, index) => (
        <Icon key={index} width={28} height={28} aria-hidden />
      ))}
    </Space>
  );
}
